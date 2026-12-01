import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShell } from './AppShell';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Taskboard — offline project management',
  description: 'A calm, offline-first project board stored entirely in your browser.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}

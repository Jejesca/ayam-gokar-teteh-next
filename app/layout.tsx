import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from './site-chrome';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ayam Gokar Teteh | Pesan Menu Online',
  description: 'Pesan ayam geprek, ayam goreng, dan minuman dari Ayam Gokar Teteh.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
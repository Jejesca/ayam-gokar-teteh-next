import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ayam Gokar Teteh | Pesan Menu Online',
  description: 'Pesan ayam geprek, ayam goreng, dan minuman dari Ayam Gokar Teteh.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#main-content">Lewati ke konten utama</a>

        <header className="site-header">
          <div className="container site-header-inner">
            <Link className="brand" href="/">AYAM GOKAR <span className="brand-accent">TETEH</span></Link>

            <nav className="site-nav" aria-label="Navigasi utama">
              <Link className="nav-link" href="/">Beranda</Link>
              <Link className="nav-link" href="/#menu">Menu</Link>
              <Link className="nav-link" href="/#tentang">Tentang</Link>
              <Link className="nav-link" href="/pesan">Pesan</Link>
              <Link className="nav-link" href="/pesanan-saya">Pesanan Saya</Link>
            </nav>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="container site-footer-inner">
            <p className="footer-brand">Ayam Gokar Teteh</p>
            <nav className="footer-nav" aria-label="Navigasi footer">
              <Link className="footer-link" href="/">Beranda</Link>
              <Link className="footer-link" href="/#menu">Menu</Link>
              <Link className="footer-link" href="/#tentang">Tentang</Link>
              <Link className="footer-link" href="/pesan">Pesan langsung</Link>
              <Link className="footer-link" href="/pesanan-saya">Lihat Pesanan Saya</Link>
            </nav>
            <p className="footer-copy">&copy; {new Date().getFullYear()} Ayam Gokar Teteh. Semua hak dilindungi.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

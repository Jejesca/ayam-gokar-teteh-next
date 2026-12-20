'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

function isAdminArea(pathname: string): boolean {
  return pathname.startsWith('/admin')
    || pathname === '/login'
    || pathname === '/setup-admin'
    || pathname === '/lupa-sandi'
    || pathname.startsWith('/lupa-sandi/');
}

export function SiteHeader() {
  const pathname = usePathname();

  if (isAdminArea(pathname)) return null;

  return (
    <>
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
    </>
  );
}

export function SiteFooter() {
  const pathname = usePathname();

  if (isAdminArea(pathname)) return null;

  return (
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
  );
}
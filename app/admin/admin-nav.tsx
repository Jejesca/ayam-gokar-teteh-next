'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Beranda' },
  { href: '/admin/pesanan', label: 'Pesanan' },
  { href: '/admin/menu', label: 'Menu' },
  { href: '/admin/penjualan', label: 'Penjualan' },
  { href: '/admin/ganti-sandi', label: 'Ganti sandi' },
  { href: '/admin/ganti-email', label: 'Ganti email' },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="admin-nav" aria-label="Navigasi admin">
      <div className="admin-nav-tabs">
        {links.map((link) => {
          const active = link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-tab${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}>
              {link.label}
            </Link>
          );
        })}
      </div>

      <form className="admin-logout" action="/api/auth/logout" method="POST">
        <button className="btn btn-secondary" type="submit">Keluar</button>
      </form>
    </nav>
  );
}

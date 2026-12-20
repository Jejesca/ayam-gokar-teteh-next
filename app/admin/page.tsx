import Link from 'next/link';

export default function AdminHome() {
  return (
    <section>
      <p className="page-lede">Kelola pesanan, menu, dan lihat ringkasan penjualan dari panel ini.</p>
      <Link className="btn btn-primary" href="/admin/pesanan">Lihat pesanan</Link>
    </section>
  );
}
